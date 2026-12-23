import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import AiAssistant from './AiAssistant';
import './AiAssistantLauncher.css';

function isCustomer(user) {
  const role = user?.role ?? user?.Role;
  return typeof role === 'string' && role.toLowerCase() === 'customer';
}

function AiAssistantLauncher() {
  const { user, token } = useAuth();
  const [open, setOpen] = useState(false);
  const hasCustomerSession = isCustomer(user) && Boolean(token);

  return (
    <>
      <button
        type="button"
        className="ai-assistant-launcher"
        aria-label="Open AI Assistant"
        onClick={() => setOpen(true)}
      >
        <span className="ai-assistant-launcher-mark" aria-hidden="true">AI</span>
        AI Assistant
      </button>
      {open && (
        <AiAssistant
          key={token || 'anonymous'}
          onClose={() => setOpen(false)}
          authToken={hasCustomerSession ? token : undefined}
          authUser={hasCustomerSession ? user : undefined}
        />
      )}
    </>
  );
}

export default AiAssistantLauncher;
