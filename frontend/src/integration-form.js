import { useState } from 'react';
import { AirtableIntegration } from './integrations/airtable';
import { NotionIntegration } from './integrations/notion';
import { HubspotIntegration } from './integrations/hubspot';
import { DataForm } from './data-form';
import './integration-form.css';

const integrationMapping = {
    'Notion': NotionIntegration,
    'Airtable': AirtableIntegration,
    'HubSpot': HubspotIntegration,
};

export const IntegrationForm = () => {
    const [integrationParams, setIntegrationParams] = useState({});
    const [user, setUser] = useState('TestUser');
    const [org, setOrg] = useState('TestOrg');
    const [currType, setCurrType] = useState(null);
    const CurrIntegration = integrationMapping[currType];

  return (
    <div className="form-container">
        <div className="form-card">
            <div className="form-header">
                <h2>integration setup</h2>
            </div>
            
            <div className="form-content">
                {/* User ID Input */}
                <div className="form-group">
                    <label htmlFor="user-id">User ID</label>
                    <input
                        id="user-id"
                        type="text"
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                        placeholder="Enter your user ID"
                        className="form-input"
                    />
                </div>

                {/* Organization ID Input */}
                <div className="form-group">
                    <label htmlFor="org-id">Organization ID</label>
                    <input
                        id="org-id"
                        type="text"
                        value={org}
                        onChange={(e) => setOrg(e.target.value)}
                        placeholder="Enter your organization ID"
                        className="form-input"
                    />
                </div>

                {/* Integration Type Selector */}
                <div className="form-group">
                    <label htmlFor="integration-select">Select Integration</label>
                    <select
                        id="integration-select"
                        value={currType || ''}
                        onChange={(e) => {
                            setCurrType(e.target.value || null);
                            setIntegrationParams({});
                        }}
                        className="form-select"
                    >
                        <option value="">Choose a service...</option>
                        {Object.keys(integrationMapping).map(key => (
                            <option key={key} value={key}>{key}</option>
                        ))}
                    </select>
                </div>

                {/* Selected Integration Component */}
                {currType && (
                    <div className="integration-section">
                        <div className="section-divider"></div>
                        <div className="integration-content">
                            <CurrIntegration 
                                user={user} 
                                org={org} 
                                integrationParams={integrationParams} 
                                setIntegrationParams={setIntegrationParams} 
                            />
                        </div>
                    </div>
                )}

                {/* Data Loading Section */}
                {integrationParams?.credentials && (
                    <div className="data-section">
                        <div className="section-divider"></div>
                        <div className="data-card">
                            <div className="data-header">
                                <h3>data management</h3>
                            </div>
                            <div className="data-content">
                                <DataForm 
                                    integrationType={integrationParams?.type} 
                                    credentials={integrationParams?.credentials} 
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
