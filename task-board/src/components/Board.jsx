import { COLUMNS } from '../constants';
import Column from './Column';

function Board( {tasks, onMoveTask})
{
    return (
        <div className="board">
            {COLUMNS.map( ( column ) =>
            (
                <Column
                    key={column.id}
                    column={column}
                    tasks={tasks.filter( (task) => task.status === column.id )}
                    onMoveTask={onMoveTask}
                />
            ))}
        </div>
    );
}

export default Board;