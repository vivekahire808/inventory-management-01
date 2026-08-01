import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('UI Error Boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: '16px',
          padding: '24px',
          textAlign: 'center',
          background: 'var(--bg-body)',
          color: 'var(--text-primary)'
        }}>
          <h1 style={{ fontSize: '20px', fontWeight: 700 }}>Something went wrong</h1>
          <pre style={{ color: '#f87171', background: '#1e293b', padding: '16px', borderRadius: '8px', maxWidth: '600px', overflow: 'auto', fontSize: '12px', textAlign: 'left' }}>
            {this.state.error?.toString()}
          </pre>
          <pre style={{ color: '#fbbf24', background: '#1e293b', padding: '16px', borderRadius: '8px', maxWidth: '600px', overflow: 'auto', fontSize: '11px', textAlign: 'left', maxHeight: '200px' }}>
            {this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary btn-md"
            style={{ marginTop: '8px' }}
          >
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
