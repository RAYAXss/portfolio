import React from 'react';

/** Limite une panne (fichier chargé à la demande introuvable, WebGL…) à son bloc : sans elle, toute la page disparaît. */
class ErrorBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default ErrorBoundary;
