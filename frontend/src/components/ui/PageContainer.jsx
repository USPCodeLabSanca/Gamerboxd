export default function PageContainer({ children, className = "", contentClassName = "" }) {
  return <main className={`page-container ${className}`}><div className={`page-content ${contentClassName}`}>{children}</div></main>;
}
