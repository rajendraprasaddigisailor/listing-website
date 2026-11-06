import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  getTravelBySlug, 
  getMatchingHubs, 
  getRelatedTravels,
  type ListingDetail 
} from '../data/listingDetails';
import { ListingDetailPage } from '../components/ListingDetailPage';
import { NotFoundPage } from './NotFoundPage';

export const TravelDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [travel, setTravel] = useState<ListingDetail | null | undefined>(undefined);
  const [relatedListings, setRelatedListings] = useState<ListingDetail[]>([]);

  useEffect(() => {
    let isMounted = true;
    if (!slug || slug === 'undefined') {
      setTravel(null);
      return;
    }

    getTravelBySlug(slug).then(async (found) => {
      if (!isMounted) return;
      if (!found) {
        setTravel(null);
        return;
      }
      setTravel(found);
      document.title = `${found.name} - ${found.locality}, Tiruvannamalai | TVM Yatri`;
      const related = await getRelatedTravels(found.slug, found.zones);
      if (isMounted) {
        setRelatedListings(related);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (travel === undefined) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="login-spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
      </div>
    );
  }

  if (travel === null) {
    return <NotFoundPage />;
  }

  const matchingHubs = getMatchingHubs(travel.zones, 'cab');
  const primaryHub = matchingHubs.length > 0 ? matchingHubs[0] : null;

  return (
    <ListingDetailPage
      listing={travel}
      primaryHub={primaryHub}
      matchingHubs={matchingHubs}
      relatedListings={relatedListings}
    />
  );
};

export default TravelDetailPage;

