import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Bath, BedDouble, Home, MapPin, Maximize2, Search } from 'lucide-react';
import { getPublicListings, type PropertyListing } from '../../shared/maps/listingsApi.js';
import PriceRangeSelect from '../../shared/maps/PriceRangeSelect.js';
import { getBuyerToken } from '../../components/discovery/buyerApi.js';
import { getGuestSavedIds } from '../../components/discovery/guestSaved.js';
import '../../shared/maps/fullscreenMap.css';
import '../../shared/maps/visitor.css';

const normalizeSearch = (value: string) => value.toLowerCase().replace(/[₱,]/g, ' ').replace(/\s+/g, ' ').trim();

export default function GuestSaved() {
  const navigate = useNavigate();
  const [ids] = useState(getGuestSavedIds);
  const [listings, setListings] = useState<PropertyListing[]>([]);
  const [query, setQuery] = useState('');
  const [propertyType, setPropertyType] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (getBuyerToken()) { navigate('/discovery/profile', { replace: true }); return; }
    let live = true;
    getPublicListings().then((items) => { if (live) setListings(items); }).catch(() => { if (live) setError(true); }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [navigate]);

  const filteredHomes = useMemo(() => {
    const homes = listings.filter((listing) => ids.includes(listing.id));
    const normalizedQuery = normalizeSearch(query);
    return homes.filter((listing) => {
      const price = Number(listing.price);
      const formattedPrice = price.toLocaleString('en-PH');
      const searchableText = normalizeSearch([
        listing.title,
        listing.location,
        listing.propertyType,
        listing.bedrooms == null ? '' : `${listing.bedrooms} bed beds bedroom bedrooms bd`,
        listing.bathrooms == null ? '' : `${listing.bathrooms} bath baths bathroom bathrooms ba`,
        String(price),
        formattedPrice,
        `php ${formattedPrice}`,
      ].join(' '));
      return (!normalizedQuery || searchableText.includes(normalizedQuery))
        && (propertyType === 'all' || listing.propertyType.toLowerCase() === propertyType.toLowerCase())
        && (!minPrice || price >= Number(minPrice))
        && (!maxPrice || price <= Number(maxPrice));
    });
  }, [ids, listings, maxPrice, minPrice, propertyType, query]);
  const homes = listings.filter((listing) => ids.includes(listing.id));

  const clearFilters = () => { setQuery(''); setPropertyType('all'); setMinPrice(''); setMaxPrice(''); };

  return <main className="property-list-page property-list-page--visitor property-list-page--guest-saved">
    <div className="property-list-topbar"><Link className="property-list-brand" to="/" aria-label="Homelane home"><img src="/logo/Purple%20House%20Path%20Logo%20Icon.png" alt="" /><span>homelane</span></Link><nav className="property-list-topbar__links" aria-label="Visitor navigation"><Link to="/visitor">Explore homes</Link><Link to="/visitor/map">Map</Link><Link to="/visitor/saved">Saved homes</Link></nav><div className="property-list-auth"><Link className="property-list-auth__signin" to="/auth/login">Sign in</Link><Link className="property-list-auth__signup" to="/auth/login?mode=signup">Create an account</Link></div></div>
    <header className="property-list-header property-list-header--visitor"><div><p>HOMELANE · SAVED HOMES</p><h1>Your saved homes</h1><span>Homes you saved on this device.</span></div></header>
    <section className="property-list-filters property-list-filters--visitor" aria-label="Search saved homes">
      <div className="property-list-filters__heading"><span className="property-list-filters__icon"><Search size={19} /></span><div><strong>Find your next home</strong><small>Filter by location, type, and budget</small></div></div>
      <div className="map-filter-fields">
        <label>Search<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title or location" /></label>
        <label>Property type<select value={propertyType} onChange={(event) => setPropertyType(event.target.value)}><option value="all">All types</option>{[...new Set(homes.map((home) => home.propertyType))].map((type) => <option key={type} value={type}>{type}</option>)}</select></label>
        <PriceRangeSelect min={minPrice} max={maxPrice} onChange={(min, max) => { setMinPrice(min); setMaxPrice(max); }} />
      </div>
    </section>
    {loading && <p className="map-empty">Loading your saved homes…</p>}
    {error && <p className="map-empty" role="alert">We could not load your saved homes right now. Please try again.</p>}
    {!loading && !error && !homes.length && <div className="property-list-empty"><span><Home size={24} /></span><h3>No saved homes yet</h3><p>Browse homes and save the ones you like to see them here.</p><div><Link to="/visitor">Browse homes <span aria-hidden="true">↗</span></Link></div></div>}
    {!loading && !error && homes.length > 0 && <section className="property-list-results property-list-results--visitor" aria-label="Saved homes">
      <div className="property-list-results__heading"><div><span className="property-list-results__eyebrow">YOUR SHORTLIST</span><h2>Saved homes</h2></div><span className="property-list-results__count">{filteredHomes.length} {filteredHomes.length === 1 ? 'home' : 'homes'}</span></div>
      {filteredHomes.length ? <div className="property-list-grid">{filteredHomes.map((listing) => {
        const detailsPath = `/visitor/properties/${encodeURIComponent(listing.id)}`;
        return <article className="property-list-card" key={listing.id}><Link className="property-list-card__link" aria-label={`View ${listing.title} property details`} to={detailsPath}>
          <span className="property-list-card__photo">{listing.photos[0] ? <img src={listing.photos[0]} alt={listing.title} /> : <span className="property-list-card__image" aria-hidden="true">⌂</span>}<span className="property-list-card__type">{listing.propertyType}</span><span className="property-list-card__photo-hint">View home <span aria-hidden="true">↗</span></span></span>
          <span className="property-list-card__body"><span className="property-list-card__title">{listing.title}</span><span className="property-list-card__location"><MapPin size={15} />{listing.location}</span><strong>₱ {Number(listing.price).toLocaleString('en-PH')}</strong><span className="property-list-card__facts">{listing.bedrooms != null && <span><BedDouble size={16} />{listing.bedrooms} bd</span>}{listing.bathrooms != null && <span><Bath size={16} />{listing.bathrooms} ba</span>}{listing.floorArea != null && <span><Maximize2 size={15} />{listing.floorArea} m²</span>}</span></span>
        </Link></article>;
      })}</div> : <div className="property-list-empty"><span><Search size={24} /></span><h3>No saved homes match those filters</h3><p>Try searching for a title, location, bedroom count, bathroom count, or price.</p><div><button type="button" onClick={clearFilters}>Clear search</button></div></div>}
    </section>}
  </main>;
}
