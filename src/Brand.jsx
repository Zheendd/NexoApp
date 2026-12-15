function Brand({ className = '', href = '#inicio', onClick }) {
  return (
    <a aria-label="NexoApp, inicio" className={`brand ${className}`.trim()} href={href} onClick={onClick}>
      <span aria-hidden="true" className="brand-mark">
        <svg fill="none" viewBox="0 0 24 24">
          <path d="M6 17V7l12 10V7" />
          <circle cx="18" cy="17" r="2" />
        </svg>
      </span>
      <span className="brand-name">Nexo<span>App</span></span>
    </a>
  )
}

export default Brand
