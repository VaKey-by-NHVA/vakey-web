import { useEffect, useRef, useState } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { usePageMotion, usePreviewMotion } from "./usePageMotion";
import "./App.css";
import { site } from "./siteContent";
import { TiThMenuOutline } from "react-icons/ti";
import { RiCloseLargeLine } from "react-icons/ri";
const { repo, download } = site;
import { VscGithub } from "react-icons/vsc";
function Icon({ windows = false }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {windows ? (
        <path
          fill="currentColor"
          stroke="none"
          d="M3 5l8-1v7H3zm10-1 8-1v8h-8zM3 13h8v7l-8-1zm10 0h8v8l-8-1z"
        />
      ) : (
        <>
          <path d="M12 3v12m-5-5 5 5 5-5" />
          <path d="M4 15v5h16v-5" />
        </>
      )}
    </svg>
  );
}
function Download({ small = false }) {
  return (
    <a className={`button ${small ? "small" : ""}`} href={download}>
      {!small && <Icon windows />}
      {small ? "Download" : "Download for Windows"}
      <Icon />
    </a>
  );
}
function Character({ kind }) {
  return (
    <svg
      className="character"
      viewBox="0 0 240 260"
      fill="none"
      aria-hidden="true"
    >
      <g
        stroke="#343433"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === "flower" ? (
          <>
            <path
              fill="#64c6ff"
              d="M86 79C49 65 39 107 62 126c-38 18-21 58 11 56-6 38 37 49 56 22 20 31 60 13 55-19 36 3 49-38 19-57 28-23 3-61-27-48-2-36-48-41-59-13-16-22-40-11-31 12Z"
            />
            <rect
              x="91"
              y="103"
              width="67"
              height="65"
              rx="20"
              fill="#fbfaf9"
            />
            <path d="m98 211-11 31-18 2m83-35 12 30 17 1M57 147l-28 12-10-9m179 0 24 13 9-9m-121-10 10 6 12-7m-22-18v5m27-5v5" />
          </>
        ) : kind === "yellow" ? (
          <>
            <path
              d="M56 173 102 52c6-17 24-20 35-4l72 113c13 22 4 40-23 43L78 211c-26 2-33-17-22-38Z"
              fill="#ffcd6c"
            />
            <path d="m87 211-8 28-19 5m107-37 10 31 18 2M58 150l-27-12-10 8m177-6 26-20 9 5M108 119v7m30-7v7m-28 19q13 13 25-2M94 48l1-19m17 13 7-20" />
          </>
        ) : (
          <>
            <path
              d="M48 167c-17-34 1-61 27-65-3-42 39-60 63-34 33-26 66 4 58 35 40 19 39 60 10 78 6 36-32 52-60 34-29 27-62 10-65-10-30 7-47-15-33-38Z"
              fill="#00c978"
            />
            <path d="m89 216-5 25-16 4m96-28 9 24 16 1M49 157l-24 7-7-10m192 1 19-13 7 7m-128-21v7m31-7v7m-31 18q15 12 29-3" />
          </>
        )}
      </g>
    </svg>
  );
}
function App() {
  const page = useRef(null);
  const tour = useRef(null);
  const [menu, setMenu] = useState(false);
  const [language, setLanguage] = useState("vi");
  const [text, setText] = useState("Xin chào, thế giới!");
  usePageMotion(page);
  usePreviewMotion(page, language);
  useEffect(() => () => tour.current?.destroy(), []);
  function startTour() {
    tour.current?.destroy();
    tour.current = driver({
      showProgress: true,
      allowClose: true,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      popoverClass: "vakey-tour",
      doneBtnText: "Finish",
      steps: [
        { element: ".hero-copy", popover: { title: "Welcome to VaKey", description: "A Vietnamese typing tool for Windows. Let’s take a quick look around." } },
        { element: ".editor", popover: { title: "Try the preview", description: "Switch between sample languages and edit the text. This preview uses your device’s keyboard." } },
        { element: "#features .section-heading", popover: { title: "Made for your words", description: "Explore Telex and VNI input, language switching, portability, and privacy." } },
        { element: "#how-it-works .steps", popover: { title: "Get started", description: "Download the ZIP, extract it, and open VaKey.exe. Then choose your input method." } },
        { element: "#download .button", popover: { title: "Ready to download?", description: "Get the latest Windows x64 release here." } },
      ],
    });
    tour.current.drive();
  }
  function changeLanguage(value) {
    setLanguage(value);
    setText(value === "vi" ? "Xin chào, thế giới!" : "Hello, world!");
  }
  return (
    <div ref={page}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header wrap">
        <a className="brand" href="#" aria-label="VaKey home">
          <span className="brand-mark">V́</span>VaKey
          <span className="brand-dot">.</span>
        </a>
        <nav
          id="navigation"
          className={menu ? "navigation open" : "navigation"}
          aria-label="Main navigation"
        >
          <a href="#features" onClick={() => setMenu(false)}>
            Why VaKey
          </a>
          <a href="#how-it-works" onClick={() => setMenu(false)}>
            How it works
          </a>
          <a href={`${repo}/releases`}>What’s new</a>
        </nav>
        <a className="github-link" href={repo} aria-label="VaKey on GitHub">
          <VscGithub size={24} />
        </a>
        <Download small />
        <button
          className="menu-toggle"
          aria-expanded={menu}
          aria-controls="navigation"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <RiCloseLargeLine /> : <TiThMenuOutline />}
        </button>
      </header>
      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="art art-left">
            <span className="star">✳</span>
            <span className="floating-key key-a">â</span>
            <Character kind="flower" />
            <span className="handwritten">a little more you.</span>
          </div>
          <div className="hero-copy">
            <a className="release-badge" href={`${repo}/releases/latest`}>
              <span>NEW</span> Explore the latest VaKey release
            </a>
            <h1 id="hero-title">
              <span className="sr-only">
                VaKey — Vietnamese typing tool for Windows:{" "}
              </span>
              Two languages.
              <br />
              One happy{" "}
              <span className="underlined">
                keyboard.
                <svg
                  viewBox="0 0 390 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M3 10Q170-2 385 7M20 15Q200 5 360 12" />
                </svg>
              </span>
            </h1>
            <p>
              VaKey, your Vietnamese typing tool for Windows.
              <br className="desktop-break" /> Type in Vietnamese and English.
              Make yourself at home.
            </p>
            <Download />
            <button className="tour-trigger" type="button" onClick={startTour}>Take a tour</button>
            <div className="download-meta">
              Windows 10/11 <span>·</span> Free & open source <span>·</span>{" "}
              Latest release
            </div>
            <a className="text-link" href={`${repo}/releases`}>
              Explore the releases
            </a>
          </div>
          <div className="art art-right">
            <span className="tiny-flower">✿</span>
            <span className="floating-key key-e">E</span>
            <Character kind="yellow" />
            <span className="sparkle">✦</span>
            <span className="handwritten">hello. xin chào.</span>
          </div>
        </section>
        <section className="playground wrap" aria-labelledby="preview-title">
          <div className="preview-intro">
            <span className="eyebrow">A LITTLE PREVIEW</span>
            <h2 id="preview-title">
              Different words.
              <br />
              Same you.
            </h2>
            <p>
              From “hello” to “xin chào”,
              <br />
              there’s room for both.
            </p>
            <span className="drawn-arrow" aria-hidden="true">
              ⤵
            </span>
          </div>
          <div className="editor">
            <div className="editor-toolbar">
              <span className="editor-label">
                <span className="mini-logo">V</span> Your words, your way
              </span>
              <div
                className="language-tabs"
                role="group"
                aria-label="Preview language"
              >
                <button
                  aria-pressed={language === "vi"}
                  onClick={() => changeLanguage("vi")}
                >
                  Tiếng Việt
                </button>
                <button
                  aria-pressed={language === "en"}
                  onClick={() => changeLanguage("en")}
                >
                  English
                </button>
              </div>
            </div>
            <label className="sr-only" htmlFor="typing-preview">
              Try writing a message
            </label>
            <textarea
              id="typing-preview"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={240}
              spellCheck={false}
            />
            <div className="editor-footer">
              <span>Go on, make it your own.</span>
              <span>Sample text · uses your device’s keyboard</span>
            </div>
          </div>
        </section>
        <section className="features wrap" id="features">
          <div className="section-heading">
            <span className="eyebrow">SMALL TOOL. EVERYDAY COMPANION.</span>
            <h2>A happy place for your words.</h2>
            <p>Everything you need. Nothing in your way.</p>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-art language-art">
                <span>ă</span>
                <span>a</span>
                <i aria-hidden="true">✦</i>
              </div>
              <h3>
                Two languages.
                <br />
                One easy switch.
              </h3>
              <p>
                Telex or VNI, just as you like it. Switch between Vietnamese and
                English with Ctrl + Shift.
              </p>
            </article>
            <article className="feature-card">
              <div className="feature-art portable-art">
                <div className="zip-folder">
                  <span>V</span>
                  <i />
                </div>
                <span className="orbit" aria-hidden="true">
                  ✧
                </span>
              </div>
              <h3>
                Small, portable.
                <br />
                Ready to go.
              </h3>
              <p>
                Unzip, open, and start typing. The .NET runtime is included, so
                there’s nothing extra to install.
              </p>
            </article>
            <article className="feature-card">
              <div className="feature-art privacy-art">
                <span className="letter-tile">
                  a<span>́</span>
                </span>
                <span className="checkmark">✓</span>
              </div>
              <h3>
                Your words.
                <br />
                Yours alone.
              </h3>
              <p>
                No recording what you type. No background network connections.
                Open source, for peace of mind.
              </p>
              <a className="text-link" href={repo}>
                Take a look on GitHub
              </a>
            </article>
          </div>
        </section>
        <section className="setup wrap" id="how-it-works">
          <div>
            <span className="eyebrow">LESS SETUP. MORE SAYING.</span>
            <h2>
              Your next words
              <br />
              start here.
            </h2>
            <p>Three little steps, and you’re on your way.</p>
            <Character kind="green" />
          </div>
          <ol className="steps">
            <li>
              <span className="step-number">1</span>
              <div>
                <h3>Download VaKey</h3>
                <p>
                  Download the latest Windows x64 ZIP.
                </p>
              </div>
            </li>
            <li>
              <span className="step-number">2</span>
              <div>
                <h3>Unpack your new companion</h3>
                <p>
                  Right-click the downloaded ZIP and choose “Extract All”. Open
                  VaKey.exe from the extracted folder.
                </p>
              </div>
            </li>
            <li>
              <span className="step-number">3</span>
              <div>
                <h3>Say it your way</h3>
                <p>
                  Choose Telex or VNI in the control panel. Press Ctrl + Shift
                  to switch languages, and start writing.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <section className="download-section wrap" id="download">
          <span className="closing-star" aria-hidden="true">
            ✳
          </span>
          <span className="eyebrow">GO ON. FIND YOUR WORDS.</span>
          <h2>
            A small download.
            <br />A whole lot to say.
          </h2>
          <p>Your keyboard’s new companion is ready when you are.</p>
          <Download />
          <div className="download-meta">
            Latest release <span>·</span> Windows x64
          </div>
          <p className="mobile-note">
            On your phone? Open this page on your Windows computer to use VaKey.
          </p>
          <a className="text-link" href={`${repo}/releases`}>
            All releases on GitHub
          </a>
        </section>
      </main>
      <footer className="footer wrap">
        <a className="brand" href="#">
          VaKey<span className="brand-dot">.</span>
        </a>
        <span>A little tool. A lot of expression.</span>
        <div>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/privacy">Privacy</a>
          <a href={repo}>GitHub</a>
          <a href={`${repo}/issues`}>Report an issue</a>
          <span>Made for your words ♡</span>
        </div>
      </footer>
    </div>
  );
}
export default App;
