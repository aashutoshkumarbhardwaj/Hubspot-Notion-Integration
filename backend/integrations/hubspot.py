import os
import json
import secrets
import base64
import sys
from urllib.parse import urlencode

from fastapi import Request, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse
import httpx

from integrations.integration_item import IntegrationItem
from redis_client import add_key_value_redis, get_value_redis, delete_key_redis

# ENV VARIABLES

CLIENT_ID = os.getenv("HUBSPOT_CLIENT_ID", "YOUR_HUBSPOT_CLIENT_ID")
CLIENT_SECRET = os.getenv("HUBSPOT_CLIENT_SECRET", "YOUR_HUBSPOT_CLIENT_SECRET")
REDIRECT_URI = os.getenv("HUBSPOT_REDIRECT_URI", "http://localhost:8000/integrations/hubspot/oauth2callback")


# AUTHORIZE

async def authorize_hubspot(user_id: str, org_id: str):
    # Validate credentials are configured
    if CLIENT_ID == "YOUR_HUBSPOT_CLIENT_ID" or CLIENT_ID is None:
        raise HTTPException(
            status_code=500, 
            detail="HubSpot CLIENT_ID not configured. Please set HUBSPOT_CLIENT_ID environment variable."
        )
    
    if CLIENT_SECRET == "YOUR_HUBSPOT_CLIENT_SECRET" or CLIENT_SECRET is None:
        raise HTTPException(
            status_code=500, 
            detail="HubSpot CLIENT_SECRET not configured. Please set HUBSPOT_CLIENT_SECRET environment variable."
        )

    state_data = {
        "state": secrets.token_urlsafe(32),
        "user_id": user_id,
        "org_id": org_id,
    }

    encoded_state = base64.urlsafe_b64encode(
        json.dumps(state_data).encode()
    ).decode()

    await add_key_value_redis(
        f"hubspot_state:{org_id}:{user_id}",
        json.dumps(state_data),
        expire=600,
    )

    params = {
        "client_id": CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "scope": "crm.objects.contacts.read crm.objects.deals.read crm.objects.companies.read",
        "state": encoded_state,
    }

    auth_url = f"https://app.hubspot.com/oauth/authorize?{urlencode(params)}"

    return RedirectResponse(auth_url)



# CALLBACK

async def oauth2callback_hubspot(request: Request):
    if request.query_params.get("error"):
        raise HTTPException(
            status_code=400,
            detail=request.query_params.get("error_description"),
        )

    code = request.query_params.get("code")
    encoded_state = request.query_params.get("state")

    if not code or not encoded_state:
        raise HTTPException(status_code=400, detail="Missing code/state")

    try:
        state_data = json.loads(
            base64.urlsafe_b64decode(encoded_state).decode()
        )
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid state")

    user_id = state_data.get("user_id")
    org_id = state_data.get("org_id")
    original_state = state_data.get("state")

    saved_state = await get_value_redis(f"hubspot_state:{org_id}:{user_id}")

    if not saved_state:
        raise HTTPException(status_code=400, detail="State not found")

    saved_state = json.loads(saved_state)

    if saved_state.get("state") != original_state:
        raise HTTPException(status_code=400, detail="State mismatch")

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.hubapi.com/oauth/v1/token",
            data={
                "grant_type": "authorization_code",
                "client_id": CLIENT_ID,
                "client_secret": CLIENT_SECRET,
                "redirect_uri": REDIRECT_URI,
                "code": code,
            },
        )

    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="Token exchange failed")

    creds = response.json()

    await add_key_value_redis(
        f"hubspot_credentials:{org_id}:{user_id}",
        json.dumps(creds),
        expire=3600,
    )

    await delete_key_redis(f"hubspot_state:{org_id}:{user_id}")

    return HTMLResponse(
        content="""
        <html>
            <script>
                window.close();
            </script>
        </html>
        """
    )



# GET CREDENTIALS

async def get_hubspot_credentials(user_id: str, org_id: str):
    creds = await get_value_redis(f"hubspot_credentials:{org_id}:{user_id}")

    if not creds:
        raise HTTPException(status_code=400, detail="No credentials found")

    return json.loads(creds)



# REFRESH TOKEN (IMPORTANT)

async def refresh_access_token(refresh_token: str):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.hubapi.com/oauth/v1/token",
            data={
                "grant_type": "refresh_token",
                "client_id": CLIENT_ID,
                "client_secret": CLIENT_SECRET,
                "refresh_token": refresh_token,
            },
        )

    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="Token refresh failed")

    return response.json()



# CREATE ITEM

def create_integration_item(obj, item_type="contact"):
    props = obj.get("properties", {})

    first = props.get("firstname") or ""
    last = props.get("lastname") or ""

    name = (first + " " + last).strip() or props.get("dealname") or "Unknown"

    return IntegrationItem(
        id=obj.get("id"),
        name=name,
        type=item_type,
        creation_time=obj.get("createdAt"),
        last_modified_time=obj.get("updatedAt"),
        url="https://app.hubspot.com/",
    )



# GET ITEMS

async def get_items_hubspot(credentials: str):
    creds = json.loads(credentials)

    access_token = creds.get("access_token")
    refresh_token = creds.get("refresh_token")

    if not access_token:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    items = []

    async with httpx.AsyncClient() as client:

        # CONTACTS
        contacts_res = await client.get(
            "https://api.hubapi.com/crm/v3/objects/contacts?limit=100",
            headers=headers,
        )

        if contacts_res.status_code == 200:
            contacts = contacts_res.json().get("results", [])
            for c in contacts:
                items.append(create_integration_item(c, "contact"))

        # DEALS
        deals_res = await client.get(
            "https://api.hubapi.com/crm/v3/objects/deals?limit=100",
            headers=headers,
        )

        if deals_res.status_code == 200:
            deals = deals_res.json().get("results", [])
            for d in deals:
                items.append(create_integration_item(d, "deal"))

        # COMPANIES
        companies_res = await client.get(
            "https://api.hubapi.com/crm/v3/objects/companies?limit=100",
            headers=headers,
        )

        if companies_res.status_code == 200:
            companies = companies_res.json().get("results", [])
            for comp in companies:
                items.append(create_integration_item(comp, "company"))

    # Print to backend console
    print("\n" + "="*80, file=sys.stderr)
    print("🚀 HUBSPOT INTEGRATION - FINAL DATA LIST", file=sys.stderr)
    print("="*80, file=sys.stderr)
    print(f"📊 Total Items Loaded: {len(items)}\n", file=sys.stderr)
    
    contacts = [item for item in items if item.type == "contact"]
    deals = [item for item in items if item.type == "deal"]
    companies = [item for item in items if item.type == "company"]
    
    if contacts:
        print(f"👤 CONTACTS ({len(contacts)}):", file=sys.stderr)
        for i, contact in enumerate(contacts, 1):
            print(f"  {i}. {contact.name} (ID: {contact.id})", file=sys.stderr)
    
    if deals:
        print(f"💼 DEALS ({len(deals)}):", file=sys.stderr)
        for i, deal in enumerate(deals, 1):
            print(f"  {i}. {deal.name} (ID: {deal.id})", file=sys.stderr)
    
    if companies:
        print(f"🏢 COMPANIES ({len(companies)}):", file=sys.stderr)
        for i, company in enumerate(companies, 1):
            print(f"  {i}. {company.name} (ID: {company.id})", file=sys.stderr)
    
    print("="*80 + "\n", file=sys.stderr)
    sys.stderr.flush()
    
    return items