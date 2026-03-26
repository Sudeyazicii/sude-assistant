import Header from '../components/Header';
import MessageList from '../components/MessageList';
import InputBar from '../components/InputBar';
import ResultCard from '../components/ResultCard';

export const ComponentRegistry: { [key: string]: React.FC<any> } = {
  Header: Header,
  MessageList: MessageList,
  InputBar: InputBar,
  ResultCard: ResultCard,
};
