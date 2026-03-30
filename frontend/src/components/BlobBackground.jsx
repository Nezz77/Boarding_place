export default function BlobBackground({ variant = 'hero' }) {
  if (variant === 'hero') {
    return (
      <div className="blob-wrapper" aria-hidden="true">
        {/* Primary blob */}
        <div style={{
          position: 'absolute', top: '-120px', right: '-80px',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle at 40% 40%, #6a1cf6 0%, #ac8eff 60%, transparent 80%)',
          borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
          opacity: 0.18,
          animation: 'blob-drift 12s ease-in-out infinite, float 8s ease-in-out infinite',
          filter: 'blur(4px)',
        }} />
        {/* Secondary blob */}
        <div style={{
          position: 'absolute', bottom: '-60px', left: '-40px',
          width: '400px', height: '400px',
          background: 'radial-gradient(circle at 60% 60%, #00647b 0%, #80deff 60%, transparent 80%)',
          borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%',
          opacity: 0.14,
          animation: 'blob-drift 14s ease-in-out infinite reverse, float 10s ease-in-out infinite',
          animationDelay: '-3s',
          filter: 'blur(4px)',
        }} />
        {/* Tertiary accent */}
        <div style={{
          position: 'absolute', top: '40%', left: '30%',
          width: '200px', height: '200px',
          background: 'radial-gradient(circle, #ff88d3 0%, transparent 70%)',
          borderRadius: '50%',
          opacity: 0.08,
          animation: 'pulse-glow 6s ease-in-out infinite',
          animationDelay: '-2s',
        }} />
      </div>
    );
  }

  if (variant === 'subtle') {
    return (
      <div className="blob-wrapper" aria-hidden="true">
        <div style={{
          position: 'absolute', top: '-80px', right: '-60px',
          width: '350px', height: '350px',
          background: 'radial-gradient(circle, #ac8eff 0%, transparent 70%)',
          borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
          opacity: 0.12,
          animation: 'blob-drift 16s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '-40px', left: '20%',
          width: '250px', height: '250px',
          background: 'radial-gradient(circle, #80deff 0%, transparent 70%)',
          borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%',
          opacity: 0.10,
          animation: 'blob-drift 18s ease-in-out infinite reverse',
        }} />
      </div>
    );
  }

  return null;
}
