import {
  BeforeInsert,
  BeforeUpdate,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Laravel mengisi created_at/updated_at dari aplikasi, sedangkan kolom di
 * database lama punya DEFAULT NULL. Hook ini mempertahankan perilaku tersebut.
 */
export abstract class TimestampedEntity {
  @CreateDateColumn({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @BeforeInsert()
  protected fillTimestampsOnInsert(): void {
    const now = new Date();
    this.createdAt ??= now;
    this.updatedAt ??= now;
  }

  @BeforeUpdate()
  protected fillUpdatedAtOnUpdate(): void {
    this.updatedAt = new Date();
  }
}
