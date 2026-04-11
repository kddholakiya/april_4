import { Table, Column, Model, PrimaryKey, AutoIncrement, AllowNull, DataType } from 'sequelize-typescript';

@Table({ tableName: 'users', timestamps: false })
export class Users extends Model<Users> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  public userId!: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  public fullname!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  public email!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  public password!: string;


  @AllowNull(false)
  @Column(DataType.ENUM('male', 'female', 'other'))
  public gender!: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  public mobile!: string;

  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  public status!: boolean;

  @Column(DataType.BIGINT)
  public createdAt!: number;

  @Column(DataType.BIGINT)
  public updatedAt?: number;
}
export default Users; // Ensure the model is exported correctly

