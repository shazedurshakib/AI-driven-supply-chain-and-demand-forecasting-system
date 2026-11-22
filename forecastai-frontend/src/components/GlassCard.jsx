export default function GlassCard({
  children,
  className = '',
  hover = true,
  delay = 0,
  padding = 'p-6',
}) {
  return (
    <div
      className={`glass ${hover ? 'glass-hover' : ''} ${padding} fade-in-up ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}