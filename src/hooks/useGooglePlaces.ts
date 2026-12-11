
import { useEffect, useRef } from "react";

type UseGooglePlacesProps = {
  enabled: boolean;
  containerRef: {
    current: HTMLDivElement | null;
  };
  onPlaceSelected: (address: string) => void;
};

export function useGooglePlaces({
  enabled,
  containerRef,
  onPlaceSelected,
}: UseGooglePlacesProps) {
  // Keep the latest callback without reinitializing autocomplete.
  const onPlaceSelectedRef = useRef(onPlaceSelected);

  useEffect(() => {
    onPlaceSelectedRef.current = onPlaceSelected;
  }, [onPlaceSelected]);

  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    let autocomplete:
      | google.maps.places.PlaceAutocompleteElement
      | null = null;

    let cancelled = false;

    const initializeAutocomplete = async () => {
      const { PlaceAutocompleteElement } =
        (await google.maps.importLibrary(
          "places"
        )) as google.maps.PlacesLibrary;

      if (cancelled || !containerRef.current) return;

      autocomplete = new PlaceAutocompleteElement();

      autocomplete.placeholder = "Search your service location...";
      autocomplete.includedRegionCodes = ["in"];

      autocomplete.addEventListener(
        "gmp-select",
        async (event: google.maps.places.PlacePredictionSelectEvent) => {
          try {
            const place = event.placePrediction.toPlace();

            await place.fetchFields({
              fields: ["formattedAddress", "location"],
            });

            if (place.formattedAddress) {
              onPlaceSelectedRef.current(place.formattedAddress);
            }
          } catch (error) {
            console.error("Google Places selection error:", error);
          }
        }
      );

      containerRef.current.replaceChildren(autocomplete);
    };

    initializeAutocomplete().catch((error) => {
      console.error("Google Places initialization error:", error);
    });

    return () => {
      cancelled = true;
      autocomplete?.remove();
    };
  }, [enabled, containerRef]);
}
