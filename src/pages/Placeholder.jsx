export default function Placeholder({ title }) {
  return (
    <div className="container" style={{ padding: '8rem 2rem', textAlign: 'center', minHeight: '60vh' }}>
      <h1 style={{ fontSize: '3rem', fontWeight: 'bold' }}>{title}</h1>
      <p className="text-muted" style={{ marginTop: '1rem', fontSize: '1.2rem' }}>This page is coming soon!</p>
    </div>
  );
}
