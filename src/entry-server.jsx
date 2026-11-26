import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import InformationPage from './InformationPage.jsx';

export function render(path) {
  return renderToString(path === '/' ? <App /> : <InformationPage path={path} />);
}
