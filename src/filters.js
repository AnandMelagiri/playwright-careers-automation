export function matchesFilters(job, filters) {
  const searchable = `${job.title} ${job.location}`.toLowerCase();
  const hasKeyword = filters.keywords.length === 0
    || filters.keywords.some((keyword) => searchable.includes(keyword));
  const hasLocation = filters.locations.length === 0
    || filters.locations.some((location) => job.location.toLowerCase().includes(location));
  return hasKeyword && hasLocation;
}
