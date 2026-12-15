
function SavedLocations({
  savedLocations,
  onRemove,
  onSelect,
  loadingLocation = null,
}) {
  return (
    <section
      className="saved-locations-section"
      aria-labelledby="saved-locations-title"
    >
      <div className="saved-locations-header">
        <div>
          <h2 id="saved-locations-title">Saved Locations</h2>

          <p>Your favourite cities in one place.</p>

          <small aria-live="polite">
            {savedLocations.length} saved{" "}
            {savedLocations.length === 1
              ? "location"
              : "locations"}
          </small>
        </div>

        <span aria-hidden="true">📍</span>
      </div>

      {savedLocations.length === 0 ? (
        <div
          className="empty-locations"
          role="status"
        >
          <span aria-hidden="true">🌍</span>

          <h3>No saved locations yet</h3>

          <p>
            Search for a city and save it to access
            its weather quickly.
          </p>
        </div>
      ) : (
        <div
          className="saved-locations-grid"
          aria-label="Your saved locations"
        >
          {savedLocations.map((location) => {
            const isLoading =
              loadingLocation === location.name;

            return (
              <article
                className="saved-location-card"
                key={`${location.latitude}-${location.longitude}`}
                aria-label={location.name}
              >
                <div className="saved-location-info">
                  <span aria-hidden="true">📍</span>

                  <h3>{location.name}</h3>
                </div>

                <div className="saved-location-actions">
                  <button
                    type="button"
                    onClick={() => onSelect(location)}
                    disabled={loadingLocation !== null}
                    aria-label={`View weather for ${location.name}`}
                    aria-busy={isLoading}
                  >
                    {isLoading
                      ? "Loading..."
                      : "View Weather"}
                  </button>

                  <button
                    type="button"
                    className="remove-location"
                    onClick={() => onRemove(location.name)}
                    disabled={loadingLocation !== null}
                    aria-label={`Remove ${location.name} from saved locations`}
                  >
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SavedLocations;
