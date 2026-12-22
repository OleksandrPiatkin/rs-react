/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import { Link, Outlet, NavLink, useMatch } from 'react-router';
import { SearchBox } from './catalog/SearchBox';

export function App() {
  const isHomePage = useMatch('/');
  const isDetailsPage = useMatch('/details/:id');
  const isCatalogShown = isHomePage || isDetailsPage;

  return (
    <div>
      <header>
        <h1>Character Catalog</h1>

        <nav aria-label="Main">
          <Link to="/" aria-current={isCatalogShown ? 'page' : undefined}>
            Catalog
          </Link>
          <NavLink to="/about">About</NavLink>
        </nav>

        {isCatalogShown && <SearchBox />}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
