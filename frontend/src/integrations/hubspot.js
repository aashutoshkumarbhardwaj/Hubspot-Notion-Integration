import { useState, useEffect } from 'react';
import axios from 'axios';

export const HubspotIntegration = ({ user, org, integrationParams, setIntegrationParams }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);

    const handleConnectClick = async () => {
        try {
            setIsConnecting(true);
            setError(null);
            
            const params = new URLSearchParams({
                user_id: user,
                org_id: org,
            });
            
            const newWindow = window.open(
                `http://localhost:8000/integrations/hubspot/authorize?${params.toString()}`,
                'HubSpot Authorization', 
                'width=600,height=700,menubar=no,toolbar=no'
            );

            if (!newWindow) {
                setIsConnecting(false);
                setError('Failed to open authorization window. Please check your pop-up blocker.');
                return;
            }

            const pollTimer = window.setInterval(() => {
                if (newWindow?.closed !== false) { 
                    window.clearInterval(pollTimer);
                    handleWindowClosed();
                }
            }, 200);
        } catch (e) {
            setIsConnecting(false);
            const errorMsg = e?.response?.data?.detail || e.message || 'Failed to authorize HubSpot';
            setError(errorMsg);
            console.error('Authorization error:', e);
        }
    }

    const handleWindowClosed = async () => {
        try {
            const formData = new FormData();
            formData.append('user_id', user);
            formData.append('org_id', org);
            const response = await axios.post(
                `http://localhost:8000/integrations/hubspot/credentials`, 
                formData
            );
            const credentials = response.data; 
            if (credentials) {
                setIsConnecting(false);
                setIsConnected(true);
                setError(null);
                setIntegrationParams(prev => ({ 
                    ...prev, 
                    credentials: credentials, 
                    type: 'HubSpot' 
                }));
            }
        } catch (e) {
            setIsConnecting(false);
            const errorMsg = e?.response?.data?.detail || e.message || 'Failed to get credentials';
            setError(errorMsg);
            console.error('Credentials error:', e);
        }
    }

    useEffect(() => {
        setIsConnected(integrationParams?.credentials ? true : false)
    }, []);

    return (
        <div className="integration-wrapper">
            {error && (
                <div className="error-box">
                    <span className="error-title">Error:</span> {error}
                </div>
            )}
            
            <div className="integration-button-container">
                <button 
                    onClick={isConnected ? () => {} : handleConnectClick}
                    disabled={isConnecting}
                    className={`connect-button ${isConnected ? 'connected' : ''}`}
                >
                    {isConnecting ? (
                        <>
                            <span className="spinner-small"></span>
                            Connecting...
                        </>
                    ) : isConnected ? (
                        '✓ HubSpot Connected'
                    ) : (
                        '↗ Connect to HubSpot'
                    )}
                </button>

                {isConnected && (
                    <div className="status-badge">
                        🔐 Credentials Active
                    </div>
                )}
            </div>
        </div>
    );
}
