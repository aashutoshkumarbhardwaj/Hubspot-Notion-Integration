import { useState } from 'react';
import axios from 'axios';
import './data-form.css';

const endpointMapping = {
    'Notion': 'notion',
    'Airtable': 'airtable',
    'HubSpot': 'hubspot',
};

const typeIcons = {
    'contact': '👤',
    'deal': '💰',
    'company': '🏢',
};

export const DataForm = ({ integrationType, credentials }) => {
    const [loadedData, setLoadedData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const endpoint = endpointMapping[integrationType];

    const handleLoad = async () => {
        try {
            setLoading(true);
            setError(null);
            const formData = new FormData();
            formData.append('credentials', JSON.stringify(credentials));
            const response = await axios.post(
                `http://localhost:8000/integrations/${endpoint}/load`, 
                formData
            );
            setLoadedData(response.data);
        } catch (e) {
            const errorMsg = e?.response?.data?.detail || e.message || 'Failed to load data';
            setError(errorMsg);
            console.error('Error loading data:', e);
        } finally {
            setLoading(false);
        }
    }

    const renderDataCards = (data) => {
        if (!Array.isArray(data) || data.length === 0) {
            return (
                <div className="info-box">
                    No data available. The integration may not have any items to display.
                </div>
            );
        }

        return (
            <div className="cards-grid">
                {data.map((item, index) => {
                    const itemType = item.type || 'default';
                    const icon = typeIcons[itemType] || '📄';
                    const name = item.name || item.title || `Item ${index + 1}`;
                    
                    return (
                        <div key={index} className="data-card">
                            <div className="card-badge">
                                <span className="badge-icon">{icon}</span>
                                <span className="badge-type">{itemType}</span>
                            </div>
                            
                            <div className="card-header">
                                <h3 className="card-title">{name}</h3>
                            </div>
                            
                            <div className="card-body">
                                {Object.entries(item).map(([key, value]) => {
                                    // Skip internal fields
                                    if (key.startsWith('_') || key === '__dict__' || key === 'type' || key === 'name') {
                                        return null;
                                    }
                                    
                                    const displayValue = String(value || '-');
                                    const isUrl = displayValue.includes('http');
                                    
                                    return (
                                        <div key={key} className="field-row">
                                            <span className="field-label">{key}</span>
                                            {isUrl ? (
                                                <a href={displayValue} target="_blank" rel="noopener noreferrer" className="field-value-link">
                                                    {displayValue.substring(0, 40)}...
                                                </a>
                                            ) : (
                                                <span className="field-value">{displayValue.substring(0, 60)}</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            
                            <div className="card-footer">
                                <span className="timestamp">ID: {item.id || 'N/A'}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="data-form-wrapper">
            <div className="button-group">
                <button
                    onClick={handleLoad}
                    disabled={loading}
                    className="btn btn-primary"
                >
                    {loading ? 'Loading...' : '↓ Load Data'}
                </button>
                <button
                    onClick={() => {
                        setLoadedData(null);
                        setError(null);
                    }}
                    disabled={loading}
                    className="btn btn-secondary"
                >
                    ✕ Clear
                </button>
            </div>

            {error && (
                <div className="error-box">
                    <span className="error-title">Error:</span> {error}
                </div>
            )}

            {loading && (
                <div className="loading-box">
                    <div className="spinner"></div>
                    <span>Loading data...</span>
                </div>
            )}

            {loadedData && !loading && (
                <div className="data-result-section">
                    <div className="result-header">
                        ✓ {loadedData.length || 0} item(s) loaded
                    </div>
                    {renderDataCards(loadedData)}
                </div>
            )}
        </div>
    );
}
