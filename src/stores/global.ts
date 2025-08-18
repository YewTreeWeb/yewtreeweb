import { atom } from 'nanostores';

export const siteMode = atom('hire');

if (typeof window !== 'undefined') {
  const savedMode = sessionStorage.getItem('siteMode')
  if (savedMode) siteMode.set(savedMode)

    siteMode.listen(value => {
      sessionStorage.setItem('siteMode', value)
      document.documentElement.setAttribute('data-mode', value)
    })
}
