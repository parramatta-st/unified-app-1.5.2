import React from 'react';

type HeaderProps = {
  showConnectionPill?: boolean;
  connectionText?: string;
  onLogout?: () => void;
};

export default function Header({ showConnectionPill=false, connectionText, onLogout }: HeaderProps){
  return (
    <header className="header">
      <div className="container flex items-center justify-between gap-2">
        <div className="brand">Success <span>Tutoring</span> <span className="text-brand">Portal</span></div>
        <div className="nav">
          {showConnectionPill && connectionText && (
            <div className="pill">{connectionText}</div>
          )}
          <a className="btn" href="/feedback">Feedback</a>
          <a className="btn" href="/print">Print</a>
          <button className="btn" onClick={()=>{
            fetch('/api/logout', { method:'POST'}).finally(()=>{
              if (onLogout) onLogout();
              window.location.href = '/login?next=/';
            })
          }}>Logout</button>
        </div>
      </div>
    </header>
  );
}
