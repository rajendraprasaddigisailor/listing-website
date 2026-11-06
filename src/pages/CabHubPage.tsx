import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CAB_HUBS, getStaticHubListings } from '../data/hubConfig';
import { HubPage } from '../components/HubPage';
import { NotFoundPage } from './NotFoundPage';

export const CabHubPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const hub = slug ? CAB_HUBS[slug] : undefined;

  useEffect(() => {
    if (hub) {
      document.title = hub.metaTitle;
    }
  }, [hub]);

  if (!hub) {
    return <NotFoundPage />;
  }

  const initialListings = getStaticHubListings(hub.filterRule, 'cab');
  const relatedHubs = hub.relatedHubSlugs
    .map((s) => CAB_HUBS[s])
    .filter(Boolean);

  return (
    <HubPage
      hub={hub}
      hubType="cab"
      initialListings={initialListings}
      relatedHubs={relatedHubs}
    />
  );
};

export default CabHubPage;

