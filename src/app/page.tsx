export default function Home() {
  return (
    <body>
      <nav className="h-16 flex items-center justify-between gap-1.5 bg-green-100">
        <a href="#">This Logo</a>
        <div>
          <a href="#chatbot">Chatbot</a>
          <a href="#login">Masuk</a>
        </div>
      </nav>

      <main>
        <div className="max-w-5xl mx-auto">
          <h1 className="size-10">BAZNAZ CHATBOT</h1>
        </div>
      </main>

      <footer>
        <div>
          <i>Initial commit by: nonaranovan</i>
        </div>
      </footer>
    </body>
  );
}
