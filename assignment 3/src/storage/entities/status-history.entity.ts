import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { RequestStatus } from '../../common/enums/request-status.enum';

@Entity('status_history')
export class StatusHistoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  requestId!: number;

  @Column({ type: 'varchar', length: 30, nullable: true })
  oldStatus!: RequestStatus | null;

  @Column({ type: 'varchar', length: 30 })
  newStatus!: RequestStatus;

  @Column({ type: 'int' })
  actorId!: number;

  @Column({ type: 'timestamp' })
  timestamp!: Date;

  @Column({ type: 'text', nullable: true })
  note!: string | null;
}
