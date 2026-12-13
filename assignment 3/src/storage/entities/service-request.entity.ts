import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Priority } from '../../common/enums/priority.enum';
import { RequestStatus } from '../../common/enums/request-status.enum';

@Entity('service_requests')
export class ServiceRequestEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'int' })
  categoryId!: number;

  @Column({ type: 'varchar', length: 80 })
  building!: string;

  @Column({ type: 'varchar', length: 30 })
  room!: string;

  @Column({ type: 'varchar', length: 20 })
  priority!: Priority;

  @Column({ type: 'varchar', length: 30 })
  status!: RequestStatus;

  @Column({ type: 'int' })
  requesterId!: number;

  @Column({ type: 'int', nullable: true })
  assignedTechnicianId!: number | null;

  @Column({ type: 'timestamp', nullable: true })
  assignedAt!: Date | null;

  @Column({ type: 'text', nullable: true })
  resolutionNote!: string | null;

  @Column({ type: 'int', nullable: true })
  resolvedByTechnicianId!: number | null;

  @Column({ type: 'timestamp', nullable: true })
  resolvedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  closedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
