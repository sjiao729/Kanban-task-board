import { COLUMNS } from '../constants';
import Column from './Column';

function Board({ tasks, members, onMoveTask, onChangeAssignees })
{
    return (
        <div className="board">
            {COLUMNS.map((column) => (
                <Column
                    key={column.id}
                    column={column}
                    tasks={tasks.filter((task) => task.status === column.id)}
                    members={members}
                    onMoveTask={onMoveTask}
                    onChangeAssignees={onChangeAssignees}
                />
            ))}
        </div>
    );
}

export default Board;