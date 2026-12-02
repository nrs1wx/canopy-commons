import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return <div className="not-found-page"><span className="not-found-number">404</span><span className="eyebrow">A PATH THAT DOESN'T LEAD ANYWHERE</span><h1>This page isn't<br /><em>in the field guide.</em></h1><p>The route may have changed or the field note you followed is no longer here.</p><div><button className="button button-quiet" onClick={() => navigate(-1)}><ArrowLeft size={15} /> Go back</button><Link className="button button-dark" to="/">Return to overview <ArrowRight size={15} /></Link></div></div>;
}
