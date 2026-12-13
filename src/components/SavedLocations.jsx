function SavedLocations({
  savedLocations,
  onRemove,
  onSelect,
}) {
  return (
    <section className="saved-locations-section">
      <div className="saved-locations-header">
        <div>
          <h2>Saved Locations</h2>
          <p>Your favourite cities in one place.</p>
        </div>

        <span>📍</span>
      </div>

      {savedLocations.length === 0 ? (
        <div className="empty-locations">
          <span>🌍</span>
          <h3>No saved locations yet</h3>
          <p>
            Search for a city and save it to access
            its weather quickly.
          </p>
        </div>
      ) : (
        <div className="saved-locations-grid">
          {savedLocations.map((location) => (
            <div
              className="saved-location-card"
              key={`${location.latitude}-${location.longitude}`}
            >
              <div className="saved-location-info">
                <span>📍</span>
                <h3>{location.name}</h3>
              </div>

              <div className="saved-location-actions">
                <button
                  type="button"
                  onClick={() => onSelect(location)}
                >
                  View Weather
                </button>

                <button
                  type="button"
                  className="remove-location"
                  onClick={() => onRemove(location.name)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default SavedLocations;