import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { STAY_HUBS, getStaticHubListings } from '../data/hubConfig';
import { HubPage } from '../components/HubPage';
import { NotFoundPage } from './NotFoundPage';

export const StayHubPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const hub = slug ? STAY_HUBS[slug] : undefined;

  useEffect(() => {
    if (hub) {
      document.title = hub.metaTitle;
    }
  }, [hub]);

  if (!hub) {
    return <NotFoundPage />;
  }

  const initialListings = getStaticHubListings(hub.filterRule, 'stay');
  const relatedHubs = hub.relatedHubSlugs
    .map((s) => STAY_HUBS[s])
    .filter(Boolean);

  return (
    <HubPage
      hub={hub}
      hubType="stay"
      initialListings={initialListings}
      relatedHubs={relatedHubs}
    />
  );
};

export default StayHubPage;

