export type CityResource = {
  title: string;
  organization: string;
  description: string;
  url: string;
  verifiedDate: string;
  applicabilityNote?: string;
};

export type CityResourceGroup = {
  serviceAreaSlug: string;
  heading: string;
  intro: string;
  resources: CityResource[];
};

export const cityResourceGroups: Record<string, CityResourceGroup> = {
  "moving-tote-rental-davenport-ia": {
    serviceAreaSlug: "moving-tote-rental-davenport-ia",
    heading: "Moving to Davenport? Useful local resources",
    intro:
      "Use these official resources to confirm current utility setup, service availability, and waste or recycling information for your Davenport address.",
    resources: [
      { title: "Water, sewer, and service setup", organization: "City of Davenport", description: "Review Davenport's current moving guidance for coordinating water, sewer, and solid-waste service when moving to or within the city.", url: "https://www.davenportiowa.com/our_community", verifiedDate: "2026-11-27", applicabilityNote: "Follow the current city and provider instructions for the specific address." },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Provider availability can depend on the address, so confirm coverage before requesting service." },
      { title: "Garbage and recycling", organization: "City of Davenport Public Works", description: "Check current collection schedules, address-based tools, recycling and disposal information, and move-related service options.", url: "https://www.davenportiowa.com/services/public_works/solid_waste", verifiedDate: "2026-11-27", applicabilityNote: "Collection arrangements can depend on the property or address. Use the official resource to confirm current service." },
    ],
  },
  "moving-tote-rental-bettendorf-ia": {
    serviceAreaSlug: "moving-tote-rental-bettendorf-ia",
    heading: "Moving to Bettendorf? Useful local resources",
    intro: "Use these official resources for current Bettendorf utility, water, energy, garbage, sewer, and stormwater information.",
    resources: [
      { title: "Bettendorf service hub", organization: "City of Bettendorf", description: "Use Bettendorf's city-maintained starting point for local services, utilities, and waste or recycling information.", url: "https://www.bettendorf.org/community/your_services.php", verifiedDate: "2026-11-27" },
      { title: "City utility billing", organization: "City of Bettendorf", description: "Review current billing information for garbage, sewer, and stormwater services.", url: "https://www.bettendorf.org/departments/finance/utility_billing/index.php", verifiedDate: "2026-11-27" },
      { title: "Water service", organization: "Iowa American Water", description: "Use Iowa American Water's current service resources when starting or managing water service for a Bettendorf address.", url: "https://www.amwater.com/iaaw/", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
    ],
  },
  "moving-tote-rental-moline-il": {
    serviceAreaSlug: "moving-tote-rental-moline-il",
    heading: "Moving to Moline? Useful local resources",
    intro: "Use these official resources for current Moline utility setup, energy service, and garbage or recycling information.",
    resources: [
      { title: "Water, sewer and city utilities", organization: "City of Moline", description: "Use Moline's Utilities page for current utility service, billing, start or stop service, and service requests.", url: "https://www.moline.il.us/1804/Utilities", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
      { title: "Garbage and recycling", organization: "City of Moline", description: "Check Moline's current garbage and recycling information, collection-day resources, and moving guidance for City-provided carts.", url: "https://www.moline.il.us/347/Garbage-Collection", verifiedDate: "2026-11-27", applicabilityNote: "Confirm current collection arrangements for the residence." },
    ],
  },
  "moving-tote-rental-rock-island-il": {
    serviceAreaSlug: "moving-tote-rental-rock-island-il",
    heading: "Moving to Rock Island? Useful local resources",
    intro: "Use these official resources for current Rock Island utility setup, energy service, and refuse or recycling information.",
    resources: [
      { title: "Water, sewer and city utilities", organization: "City of Rock Island", description: "Review Rock Island's current utility information for water and sewer service, billing, and move-related account information.", url: "https://www.rigov.org/291/Utility-Billing", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
      { title: "Garbage, recycling and yard waste", organization: "City of Rock Island", description: "Check current pickup-day resources and information for refuse, recycling, yard waste, special pickups, and drop-off options.", url: "https://www.rigov.org/70/Refuse-Recycling-Yard-Waste", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-east-moline-il": {
    serviceAreaSlug: "moving-tote-rental-east-moline-il",
    heading: "Moving to East Moline? Useful local resources",
    intro: "Use these official resources for current East Moline water, sewer, energy, garbage, and recycling information.",
    resources: [
      { title: "Water and sewer", organization: "City of East Moline", description: "Review current East Moline water and sewer billing information and service resources.", url: "https://www.eastmoline.com/309/Water-Sewer-Billing", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
      { title: "Garbage and recycling", organization: "City of East Moline", description: "Check East Moline's current garbage, recycling, collection, and disposal information.", url: "https://www.eastmoline.com/157/Garbage", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-silvis-il": {
    serviceAreaSlug: "moving-tote-rental-silvis-il",
    heading: "Moving to Silvis? Useful local resources",
    intro: "Use these official resources for current Silvis municipal services and energy-service information.",
    resources: [
      { title: "Water, sewer and garbage services", organization: "City of Silvis", description: "Review Silvis city services for current water, sewer and garbage billing information, garbage pickup, recycling, and disposal resources.", url: "https://silvisil.org/city-services.html", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
    ],
  },
  "moving-tote-rental-milan-il": {
    serviceAreaSlug: "moving-tote-rental-milan-il",
    heading: "Moving to Milan? Useful local resources",
    intro: "Use these official resources for current Milan water, sewer, energy, garbage, bulk-item, yard-waste, and recycling information.",
    resources: [
      { title: "Water and sewer", organization: "Village of Milan", description: "Review the Village of Milan's current water and sewer information for municipal utility services.", url: "https://www.milanil.org/water-and-sewer", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
      { title: "Garbage, bulk items and yard waste", organization: "Village of Milan", description: "Check current residential garbage, bulk-item, appliance, brush, and yard-waste information.", url: "https://www.milanil.org/public-works/page/garbage-bulk-brush-appliances", verifiedDate: "2026-11-27" },
      { title: "Recycling", organization: "Village of Milan", description: "Use Milan's durable recycling page for current residential recycling information and schedule resources.", url: "https://www.milanil.org/public-works/page/recycling", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-geneseo-il": {
    serviceAreaSlug: "moving-tote-rental-geneseo-il",
    heading: "Moving to Geneseo? Useful local resources",
    intro: "Use these official resources for current Geneseo municipal utility, refuse, recycling, and yard-waste information.",
    resources: [
      { title: "Electric, water, sewer and trash service", organization: "City of Geneseo / Geneseo Municipal Utilities", description: "Use Geneseo Municipal Utilities for current new-service, billing, and account information for electric, water or sewer, and trash service.", url: "https://www.cityofgeneseo.com/departments/utility-billing/", verifiedDate: "2026-11-27" },
      { title: "Garbage, recycling and yard waste", organization: "City of Geneseo", description: "Check Geneseo's current refuse, recycling, large-item pickup, yard-waste, and collection-calendar information.", url: "https://www.cityofgeneseo.com/resources/refuserecyclingyardwaste/", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-leclaire-ia": {
    serviceAreaSlug: "moving-tote-rental-leclaire-ia",
    heading: "Moving to LeClaire? Useful local resources",
    intro: "Use these official resources for current LeClaire utility-provider, garbage, recycling, and disposal information.",
    resources: [
      { title: "Water, electric, gas and local utility providers", organization: "City of LeClaire", description: "Use LeClaire's official Utility Providers page to find current information for water, electricity, natural gas, garbage or recycling, and other local providers.", url: "https://www.leclaireiowa.gov/367/Utility-Providers", verifiedDate: "2026-11-27" },
      { title: "Garbage and recycling", organization: "City of LeClaire", description: "Check LeClaire's current garbage and recycling information, including pickup resources, recycling, bulk waste, yard waste, and other disposal options.", url: "https://www.leclaireiowa.gov/382/Garbage-Recycling", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-coal-valley-il": {
    serviceAreaSlug: "moving-tote-rental-coal-valley-il",
    heading: "Moving to Coal Valley? Useful local resources",
    intro: "Use these official resources for current Coal Valley utilities, energy service, garbage pickup, and recycling information.",
    resources: [
      { title: "Water, sewer and village utilities", organization: "Village of Coal Valley", description: "Use Coal Valley's Utilities page for current water or sewer billing information and links to other Village services.", url: "https://www.coalvalleyil.org/for-residents/utilities/", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
      { title: "Garbage pickup", organization: "Village of Coal Valley", description: "Check Coal Valley's current residential garbage information, collection resources, and guidance for Village-provided carts.", url: "https://www.coalvalleyil.org/for-residents/garbage-pickup/", verifiedDate: "2026-11-27", applicabilityNote: "Check the official page for current collection and cart guidance when moving." },
      { title: "Recycling", organization: "Village of Coal Valley", description: "Check Coal Valley's current curbside recycling guidance, collection-calendar resources, accepted-material information, and cardboard preparation instructions.", url: "https://www.coalvalleyil.org/for-residents/recycling/", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-colona-il": {
    serviceAreaSlug: "moving-tote-rental-colona-il",
    heading: "Moving to Colona? Useful local resources",
    intro: "Use these official resources for current Colona water, sewer, refuse, energy, garbage, and recycling information.",
    resources: [
      { title: "Water, sewer and refuse service", organization: "City of Colona", description: "Use Colona's Water Services and Billing page for current information about establishing water and sewer service, utility billing, and moving-related account information.", url: "https://www.colonail.com/water", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer service tools and confirm service availability for the address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
      { title: "Garbage and recycling", organization: "City of Colona", description: "Check Colona's current refuse and curbside recycling information, including special-item and yard-waste resources.", url: "https://www.colonail.com/refuse", verifiedDate: "2026-11-27" },
    ],
  },
  "moving-tote-rental-port-byron-il": {
    serviceAreaSlug: "moving-tote-rental-port-byron-il",
    heading: "Moving to Port Byron? Useful local resources",
    intro: "Use these durable resources for current Port Byron Village services and energy-service information.",
    resources: [
      { title: "Water, sewer and Village services", organization: "Village of Port Byron", description: "Review Port Byron's current Village information for water or sewer, residential garbage, recycling, yard waste, and related municipal services.", url: "https://www.portbyronil.com/businesses", verifiedDate: "2026-11-27" },
      { title: "Electricity and natural gas", organization: "MidAmerican Energy", description: "Use MidAmerican Energy's current start, stop, or transfer tools and confirm service availability for the specific address.", url: "https://www.midamericanenergy.com/start-stop-service", verifiedDate: "2026-11-27", applicabilityNote: "Confirm provider availability for the specific address before requesting service." },
    ],
  },
};

export function getCityResourceGroup(serviceAreaSlug: string) {
  return cityResourceGroups[serviceAreaSlug] ?? null;
}
