import { Routes, Route, Link } from 'react-router-dom'
import { Destination } from './Destination'
import { Directory } from './Directory'
import {Compare} from './Compare'
import { Passport, Roadbook } from './Journal'
import { Guide, Seasons, Discover, Numbers, Credits } from './Explore'
export default function Pages() {
  return (
    <Routes>
      {Object.entries({
        parks: Directory,
        'park/:id': Destination,
        'poster/:id': () => <Destination poster />,
        compare: Compare,
        passport: Passport,
        roadbook: Roadbook,
        guide: Guide,
        seasons: Seasons,
        discover: Discover,
        numbers: Numbers,
        credits: Credits,
      }).map(([path, Page]) => (
        <Route key={path} path={path} element={<Page />} />
      ))}
      <Route
        path="*"
        element={
          <section className="wrap">
            <h1>Off the trail</h1>
            <Link to="/">Return home</Link>
          </section>
        }
      />
    </Routes>
  )
}
