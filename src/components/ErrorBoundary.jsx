import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          background: '#0A0A0B',
          color: '#F5F5F7',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <h1 style={{ color: '#EF4444', marginBottom: '16px' }}>Something went wrong.</h1>
          <p style={{ color: '#A1A1AA', marginBottom: '24px' }}>
            The application encountered an unexpected error.
          </p>
          <div style={{
            background: '#18181B',
            padding: '20px',
            borderRadius: '8px',
            border: '1px solid #3F3F46',
            maxWidth: '800px',
            width: '100%',
            overflow: 'auto',
            textAlign: 'left'
          }}>
            <h3 style={{ color: '#FF6B35', marginBottom: '12px', fontSize: '14px' }}>
              {this.state.error && this.state.error.toString()}
            </h3>
            <pre style={{ color: '#A1A1AA', fontSize: '12px', whiteSpace: 'pre-wrap' }}>
              {this.state.errorInfo && this.state.errorInfo.componentStack}
            </pre>
          </div>
          <button 
            onClick={() => window.location.reload()}
            style={{
              marginTop: '24px',
              background: '#FF6B35',
              color: '#fff',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
