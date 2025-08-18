import { atom } from 'nanostores';

export const siteMode = atom('default');

export const siteTheme = atom('');

if (typeof window !== 'undefined') {
  // Update site theme and mode
  const savedTheme = localStorage.getItem('theme');
  const siteBody = document.getElementById('site-body');

  if (savedTheme) siteTheme.set(savedTheme);
  
  if (siteBody) {
    if (savedTheme) {
      siteBody.dataset.theme = savedTheme;
    }

    siteBody.dataset.mode = siteMode.value;
    siteMode.listen((value) => {
      siteBody.dataset.mode = value;
    });

    siteTheme.listen((value) => {
      siteBody.dataset.theme = value;
    });
  }
}
