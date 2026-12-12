import { useFeature } from '@/hooks/useSiteSettings';
import HomeScrapRates from './HomeScrapRates';
import HomeFrontDoorView from './HomeFrontDoorView';

export default function HomeFrontDoor() {
 const showRates = useFeature('showRates');
 return <HomeFrontDoorView showRates={showRates} ratesPanel={<HomeScrapRates />} />;
}
