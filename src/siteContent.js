export const site = {
  origin: "https://vakey-web.vercel.app",
  name: "VaKey",
  title: "VaKey — Vietnamese typing tool for Windows",
  description:
    "VaKey is a free, open-source Vietnamese typing tool for Windows 10 and 11, with Telex, VNI, and Vietnamese–English switching.",
  keywords: ["Vietnamese typing tool", "Vietnamese keyboard", "Telex", "VNI"],
  repo: "https://github.com/VaKey-by-NHVA/vakey-app",
  download: "https://vakey-web.vercel.app/api/download",
  author: "Nguyen Ha Viet Anh",
  authorUrl: "https://github.com/anhnhv2503",
  // Update only when the page content changes, not on every deployment.
  updated: "2026-11-27",
};

export const informationPages = {
  "/about": {
    title: "About VaKey",
    description:
      "Learn about VaKey, the open-source Vietnamese typing tool for Windows, and its author.",
    sections: [
      {
        heading: "A Vietnamese typing tool for Windows",
        text: "VaKey is a free, open-source desktop typing tool for Windows 10 and Windows 11 on x64 computers. It supports Telex and VNI input and produces Unicode text. The project is designed for people who write in Vietnamese and English during the same day. Ctrl + Shift switches between the two language modes, and the control panel lets users choose a different shortcut and their preferred input method.",
      },
      {
        heading: "Project and author",
        text: "The VaKey repository identifies Nguyen Ha Viet Anh, also known as BugMaker, as its author and publishes the source under the MIT license. This website introduces the tool and links to its GitHub releases. The repository is the source of truth for code, current release notes, supported behavior, and issue reports. VaKey is presented here as a software project; this site does not assert a registered company identity or a business mailing address.",
        link: { label: "Read the VaKey repository", url: site.repo },
      },
      {
        heading: "Getting started",
        text: "Download the latest Windows x64 ZIP, extract the archive, open VaKey.exe, and choose Telex or VNI in the control panel. The text field on this website is an editable example using your existing device keyboard; it does not install VaKey or run the desktop input engine in your browser.",
        link: {
          label: "View release notes and downloads",
          url: `${site.repo}/releases`,
        },
      },
    ],
  },
  "/contact": {
    title: "Contact and support",
    description:
      "Find the public support channel for VaKey and learn what to include in a useful bug report.",
    sections: [
      {
        heading: "Get help with VaKey",
        text: "The public support channel for VaKey is the issue tracker in the project’s GitHub repository. Search existing issues before opening a new report, since another user may have described the same problem or a maintainer may have posted a workaround. Opening an issue requires a GitHub account. This website does not provide a private contact form, publish a support email or phone number, or promise a response time.",
        link: {
          label: "Open the VaKey issue tracker",
          url: `${site.repo}/issues`,
        },
      },
      {
        heading: "What to include in a bug report",
        text: "Include your VaKey version, Windows version, selected input method, affected application, and steps that reproduce the problem. Describe the keys you typed, the result you expected, and the result you received using a short, non-sensitive example. If multiple Vietnamese input tools are running, mention them because simultaneous input tools can cause duplicate accents. Do not post passwords, private documents, or personal information in a public issue.",
      },
      {
        heading: "Project ownership and privacy questions",
        text: "The upstream README names Nguyen Ha Viet Anh (BugMaker) as the author. Use the repository to find publicly available project information and ask questions about documented behavior. For questions about this website’s privacy description, use the same public issue channel and identify the page you are asking about. Do not send confidential security details through a public issue; check the repository for any published private reporting instructions first.",
        link: {
          label: "Visit the author’s public GitHub profile",
          url: site.authorUrl,
        },
      },
    ],
  },
  "/privacy": {
    title: "Privacy information",
    description:
      "How the VaKey website preview works, which external services it uses, and where to verify desktop privacy behavior.",
    sections: [
      {
        heading: "The website preview",
        text: "The editable language preview stores its text in React component state in your browser. The application code does not submit that text to a server, save it in browser storage, or use it for analytics. Reloading the page resets the example. The language buttons replace it with sample text. The preview uses your device’s current keyboard and is separate from the VaKey desktop application. Avoid entering confidential information into public demonstrations.",
      },
      {
        heading: "Hosting and external requests",
        text: "This website is hosted on Vercel. Requests to load the site can expose ordinary connection information, such as an IP address and user-agent header, to the hosting provider. Fonts are loaded from Google Fonts, which requires requests to Google servers. Download, source-code, and support links lead to GitHub, where that service’s policies apply. The site’s source does not include an analytics SDK, advertising tracker, account system, or cookie-based application storage. This description does not claim that infrastructure providers keep no logs.",
        link: {
          label: "Read Vercel’s privacy policy",
          url: "https://vercel.com/legal/privacy-policy",
        },
      },
      {
        heading: "The desktop application",
        text: "The upstream VaKey README states that the desktop tool does not record typed content or make background network connections. That statement describes the desktop software, not the hosting or font services used by this website. Review the source and release notes when assessing a particular version. For questions or corrections, consult the public contact page and avoid sharing sensitive typing samples in issue reports.",
        link: { label: "Contact and support", url: "/contact" },
      },
    ],
  },
};
