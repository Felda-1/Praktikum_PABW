import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'job_batches' })
export class JobBatch {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'total_jobs', type: 'int' })
  totalJobs: number;

  @Column({ name: 'pending_jobs', type: 'int' })
  pendingJobs: number;

  @Column({ name: 'failed_jobs', type: 'int' })
  failedJobs: number;

  @Column({ name: 'failed_job_ids', type: 'longtext' })
  failedJobIds: string;

  @Column({ type: 'mediumtext', nullable: true })
  options: string | null;

  @Column({ name: 'cancelled_at', type: 'int', nullable: true })
  cancelledAt: number | null;

  @Column({ name: 'created_at', type: 'int' })
  createdAt: number;

  @Column({ name: 'finished_at', type: 'int', nullable: true })
  finishedAt: number | null;
}
