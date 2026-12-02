import { ArrowRight, WifiOff } from 'lucide-react';
import { Link } from 'react-router';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function OfflinePage() {
  const online = useOnlineStatus();
  return <div className="offline-page"><div className="offline-mark"><WifiOff size={24} /></div><span className="eyebrow">FIELD MODE / {online ? 'CONNECTION RESTORED' : 'OFFLINE'}</span><h1>{online ? 'You are back in range.' : 'The field is out of range.'}</h1><p>{online ? 'Reconnect to your workspace and continue where you left off.' : 'Your seed bank catalog is stored on this device. Personal sites and saved plans will sync when you reconnect.'}</p><div className="offline-actions"><Link className="button button-dark" to="/plants">Open cached seed bank <ArrowRight size={15} /></Link>{online && <Link className="text-button" to="/dashboard">Return to dashboard</Link>}</div><span className="offline-status"><i className={online ? 'connected' : ''} /> {online ? 'Network connection is available' : 'Waiting for a connection'}</span></div>;
}
