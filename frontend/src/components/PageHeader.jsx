// components/PageHeader.jsx - the coloured banner at the top of inner pages
function PageHeader({ title, subtitle, label }) {
  return (
    <section className="page-header">
      {label && <p className="breadcrumb">{label}</p>}
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </section>
  );
}

export default PageHeader;
