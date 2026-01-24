import { Header } from "../components/Layout/Header";
import { HotelResults } from "../components/Results/HotelResults";
import { HotelSearch } from "../components/Search/HotelSearch";

export default function Hotels() {
  return (
    <section>
      <Header />
      <HotelSearch />
      <HotelResults />
    </section>
  );
}
