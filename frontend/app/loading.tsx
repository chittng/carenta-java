export default function Loading() {
  return (
    <div className="loading" role="status" aria-label="Đang tải">
      <div />
      <div className="my-cars">
        {Array.from({ length: 6 }, (_, i) => (
          <div className="panel" key={i}>
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
    </div>
  );
}
