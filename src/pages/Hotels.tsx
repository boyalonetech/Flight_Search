import { HotelResults } from "../components/Results/HotelResults";
import { HotelSearch } from "../components/Search/HotelSearch";

export default function Hotels() {
  return (
    <section>
      <HotelSearch />
      <HotelResults />
    </section>
  );
}
