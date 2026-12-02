import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function OfflineStatus() {
  const online = useOnlineStatus();
  return <div className={`network-status ${online ? 'is-online' : 'is-offline'}`} role="status"><span />{online ? 'Online' : 'Offline mode'}</div>;
}
