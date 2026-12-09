// Slide order for the story player. Slides that need data the export doesn't have are skipped.
import IntroSlide from './IntroSlide';
import SquadSlide from './SquadSlide';
import ChatsSlide from './ChatsSlide';
import MonthSlide from './MonthSlide';
import DaysSlide from './DaysSlide';
import HourSlide from './HourSlide';
import TopicsSlide from './TopicsSlide';
import MixSlide from './MixSlide';
import StyleSlide from './StyleSlide';
import MannersSlide from './MannersSlide';
import LongestSlide from './LongestSlide';
import PersonaSlide from './PersonaSlide';
import SummarySlide from './SummarySlide';

export function slidesFor(d) {
  const hasText = d.textMsgs >= 5;
  return [
    IntroSlide,
    d.sources.length > 1 && SquadSlide,
    ChatsSlide,
    MonthSlide,
    DaysSlide,
    HourSlide,
    TopicsSlide,
    d.categories.length > 1 && MixSlide,
    hasText && StyleSlide,
    hasText && d.please + d.thanks > 0 && MannersSlide,
    LongestSlide,
    PersonaSlide,
    SummarySlide,
  ].filter(Boolean);
}
