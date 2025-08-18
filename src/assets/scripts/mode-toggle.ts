import { siteMode } from "../../stores/index.js"

    // Toggle site mode
  const btnMe = document.getElementById('btn-me')
  const btnHire = document.getElementById('btn-hire')

  btnMe?.addEventListener('click', () => siteMode.set('me'))
  btnHire?.addEventListener('click', () => siteMode.set('hire'))

  console.log("🚀 ~ siteMode:", siteMode)