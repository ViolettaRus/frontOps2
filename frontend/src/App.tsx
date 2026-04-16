import './App.css'

function App() {
  const year = new Date().getFullYear()

  return (
    <main className="page">
      <header className="hero">
        <p className="badge">frontOps2</p>
        <h1>Приложение по HTTPS</h1>
        <p className="lead">
          SPA на React: сборка через Vite, доставка через GitLab CI и Nginx с SSL.
        </p>
      </header>
      <section className="grid">
        <article className="card">
          <h2>Nginx</h2>
          <p>Отдаёт статику и при необходимости обрабатывает запросы Let&apos;s Encrypt.</p>
        </article>
        <article className="card">
          <h2>GitLab CI</h2>
          <p>Сборка артефакта и выкладка на сервер по SSH без секретов в репозитории.</p>
        </article>
        <article className="card">
          <h2>SSL</h2>
          <p>Сертификат выпускается на сервере и монтируется в контейнер — сайт по HTTPS.</p>
        </article>
      </section>
      <footer className="footer">
        <span>{year}</span>
      </footer>
    </main>
  )
}

export default App
