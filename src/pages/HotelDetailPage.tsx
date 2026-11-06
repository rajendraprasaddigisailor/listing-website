import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  getHotelBySlug, 
  getMatchingHubs, 
  getRelatedHotels,
  type ListingDetail 
} from '../data/listingDetails';
import { ListingDetailPage } from '../components/ListingDetailPage';
import { NotFoundPage } from './NotFoundPage';

export const HotelDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [hotel, setHotel] = useState<ListingDetail | null | undefined>(undefined);
  const [relatedListings, setRelatedListings] = useState<ListingDetail[]>([]);

  useEffect(() => {
    let isMounted = true;
    if (!slug || slug === 'undefined') {
      setHotel(null);
      return;
    }

    getHotelBySlug(slug).then(async (found) => {
      if (!isMounted) return;
      if (!found) {
        setHotel(null);
        return;
      }
      setHotel(found);
      document.title = `${found.name} - ${found.locality}, Tiruvannamalai | TVM Yatri`;
      const related = await getRelatedHotels(found.slug, found.zones);
      if (isMounted) {
        setRelatedListings(related);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (hotel === undefined) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="login-spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
      </div>
    );
  }

  if (hotel === null) {
    return <NotFoundPage />;
  }

  const matchingHubs = getMatchingHubs(hotel.zones, 'stay');
  const primaryHub = matchingHubs.length > 0 ? matchingHubs[0] : null;

  return (
    <ListingDetailPage
      listing={hotel}
      primaryHub={primaryHub}
      matchingHubs={matchingHubs}
      relatedListings={relatedListings}
    />
  );
};

export default HotelDetailPage;

