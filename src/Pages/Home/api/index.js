import { sdk } from "@shared/lib";

// Slides from the admin "Slider" page; if they fail to load the slider falls back to automatic.
export const getHeroSlides = async () => {
    try {
        const response = await sdk.client.fetch("/store/hero-slides");
        return response.hero_slides || [];
    } catch {
        return [];
    }
};
