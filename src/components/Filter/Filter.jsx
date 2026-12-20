import { useDispatch, useSelector } from 'react-redux';
import { selectFilter } from '../../redux/selectors';
import { changeFilter } from '../../redux/filterSlice';
import styles from './Filter.module.css';

export const Filter = () => {
  const dispatch = useDispatch();
  const filter = useSelector(selectFilter);

  return (
    <label className={styles.filter}>
      <input
        aria-label="Пошук контактів за ім'ям"
        className={styles.input}
        onChange={event => dispatch(changeFilter(event.target.value))}
        placeholder="Пошук контактів"
        type="search"
        value={filter}
      />
    </label>
  );
};
