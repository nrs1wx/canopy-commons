import { ArrowUpRight, Heart, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

export default function PlantCard({ plant }) {
  const { user } = useAuth();
  const { has, toggle } = useFavorites();
  const navigate = useNavigate();
  const favorite = has(plant.id);
  const handleFavorite = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) return navigate('/login');
    try { await toggle(plant.id); } catch { /* The provider exposes the saved-data error. */ }
  };
  return <article className="plant-card">
    <div className={`plant-art art-${plant.flowerColor}`} aria-hidden="true"><span className="art-orbit" /><span className="art-stem" /><span className="art-leaf art-leaf-one" /><span className="art-leaf art-leaf-two" /><span className="art-flower">✳</span><span className="art-label">ACCESSION {plant.accession}</span></div>
    <div className="plant-card-body">
      <div className="plant-tags"><span>{plant.habitat}</span><button className={`favorite-button${favorite ? ' is-favorite' : ''}`} aria-label={favorite ? 'Remove from seed bank' : 'Save to my seed bank'} onClick={handleFavorite}><Heart size={17} fill={favorite ? 'currentColor' : 'none'} /></button></div>
      <Link to={`/plants/${plant.id}`} className="plant-title-link"><h3>{plant.common}</h3><span className="scientific">{plant.scientific}</span></Link>
      <div className="plant-card-meta"><span><MapPin size={14} /> {plant.ecoregion}</span><span>{plant.bloom}</span></div>
      <Link to={`/plants/${plant.id}`} className="card-arrow" aria-label={`View ${plant.common}`}><ArrowUpRight size={17} /></Link>
    </div>
  </article>;
}
