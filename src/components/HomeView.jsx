import { t } from '../i18n/he.js';
import AndorraInfoCard from './AndorraInfoCard.jsx';
import PaymentsCard from './PaymentsCard.jsx';
import { googleCalendarUrl, icsHref, tripIcs } from '../lib/calendar.js';
import { flightsOf, nextFlight } from '../lib/flights.js';
import { myOpenTasks } from '../lib/groups.js';
import { formatRange } from '../lib/tripInfo.js';
import FlightsCard, { statusText } from './FlightsCard.jsx';
import GrandvaliraCard from './GrandvaliraCard.jsx';
import NotesCard from './NotesCard.jsx';
import OnMeCard from './OnMeCard.jsx';
import PeopleCard, { InfoList } from './PeopleCard.jsx';
import SharedList from './SharedList.jsx';
import SkiMap from './SkiMap.jsx';
import TownMapCard from './TownMapCard.jsx';
import WeatherCard from './WeatherCard.jsx';
import WebcamsCard from './WebcamsCard.jsx';

const T = t.trip;
const JUMPS = ['list', 'map', 'town', 'flights', 'weather', 'webcams', 'payments', 'notes', 'people', 'andorra'];

const jumpTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

// "Add to calendar" for the trip dates: an .ics file (iPhone, Outlook) and a Google Calendar link.
function CalendarLinks({ trip, tripCode }) {
  const info = trip.info ?? {};
  const event = {
    uid: `${tripCode}@snow-crew`,
    title: trip.name,
    from: info.dateFrom,
    to: info.dateTo,
    location: info.lodging ? `${info.lodging}, Andorra` : 'Andorra',
    url: `${window.location.origin}${window.location.pathname}`,
  };
  const ics = tripIcs(event);
  if (!ics) return null;
  return (
    <div className="cal-row">
      <a className="btn btn-small" href={icsHref(ics)} download={T.calendar.file}>{T.calendar.ics}</a>
      <a className="btn btn-small btn-quiet" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">{T.calendar.google}</a>
    </div>
  );
}

// Trip name, dates, the logistics the admin filled in, and what's next for me.
function TripHeader({ trip, tripCode, me, groups, isAdmin, onGoAdmin }) {
  const info = trip.info ?? {};
  // My own next flight if I marked one, else the crew's next flight.
  const myFlight = me ? nextFlight(flightsOf(info.flights, me.id)) : null;
  const flight = myFlight ?? nextFlight(info.flights);
  const onMe = me ? myOpenTasks(groups, me.id).length : 0;
  const rows = [
    { id: 'lodging', label: t.fields.lodging, value: info.lodging },
    { id: 'meetingPoint', label: t.fields.meetingPoint, value: info.meetingPoint },
    { id: 'emergencyContact', label: t.fields.emergencyContact, value: info.emergencyContact },
    { id: 'notes', label: t.fields.notes, value: info.notes },
  ];
  const sub = [info.resort, formatRange(info.dateFrom, info.dateTo)].filter(Boolean).join(' · ');

  return (
    <section className="card trip-header">
      <div className="trip-head">
        <div>
          <h1 className="trip-name">{trip.name}</h1>
          {sub && <p className="trip-sub">{sub}</p>}
          <CalendarLinks trip={trip} tripCode={tripCode} />
        </div>
      </div>
      {(flight || onMe > 0) && (
        <div className="next-up">
          {flight && (
            <button className="next-chip" onClick={() => jumpTo('flights')}>
              {myFlight ? T.myFlight : T.nextFlight}: <b dir="ltr">{flight.number}</b> · {statusText(flight)}
            </button>
          )}
          {onMe > 0 && (
            <button className="next-chip" onClick={() => jumpTo('list')}>{T.onMe(onMe)}</button>
          )}
        </div>
      )}
      {rows.some((r) => r.value) ? (
        <InfoList rows={rows} />
      ) : (
        isAdmin && (
          <p className="muted small">
            {t.home.noTripInfo} <button className="btn btn-link" onClick={onGoAdmin}>{t.home.fillTripInfo}</button>
          </p>
        )
      )}
      <nav className="jump-row" aria-label={T.list.title}>
        {JUMPS.filter((id) => me || id !== 'people').map((id) => (
          <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); jumpTo(id); }}>{T.jump[id]}</a>
        ))}
      </nav>
    </section>
  );
}

// First page: everything the crew shares. Weather and flights sit beside the list on wide screens.
export default function HomeView({ tripCode, trip, me, members, groups, teams, messages, weather, isAdmin, onGoAdmin, onToast }) {
  return (
    <div className="trip-home">
      <TripHeader trip={trip} tripCode={tripCode} me={me} groups={groups} isAdmin={isAdmin} onGoAdmin={onGoAdmin} />
      <div className="col col-main">
        {me && <OnMeCard id="onme" tripCode={tripCode} trip={trip} me={me} members={members} groups={groups} teams={teams} onJumpTo={jumpTo} />}
        <SharedList id="list" tripCode={tripCode} groups={groups} me={me} members={members} canEdit={Boolean(me) || isAdmin} isAdmin={isAdmin} messages={messages} />
        <SkiMap id="map" />
        <TownMapCard id="town" trip={trip} />
        {me && <PeopleCard id="people" tripCode={tripCode} trip={trip} members={members} me={me} isAdmin={isAdmin} onToast={onToast} />}
      </div>
      <div className="col col-side">
        <WeatherCard id="weather" weather={weather} />
        <GrandvaliraCard id="slopes" />
        <WebcamsCard id="webcams" />
        <FlightsCard id="flights" tripCode={tripCode} trip={trip} me={me} members={members} isAdmin={isAdmin} />
        <PaymentsCard id="payments" />
        <NotesCard id="notes" tripCode={tripCode} messages={messages} me={me} members={members} isAdmin={isAdmin} onToast={onToast} />
      </div>
      <AndorraInfoCard id="andorra" trip={trip} tripCode={tripCode} isAdmin={isAdmin} onToast={onToast} />
    </div>
  );
}
