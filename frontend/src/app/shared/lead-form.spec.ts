import { toLead } from './lead-form';

describe('toLead', () => {
  it('folds extra fields into the message and keeps every checked option', () => {
    const data = new FormData();
    data.append('name', 'An');
    data.append('phone', '0900000000');
    data.append('Tổ chức', 'ABC');
    data.append('Nhu cầu', 'LMS');
    data.append('Nhu cầu', 'VR');
    data.append('Ghi chú', '');
    expect(toLead(data, 'Dự án')).toEqual({
      name: 'An',
      phone: '0900000000',
      email: '',
      message: 'Nguồn: Dự án\nTổ chức: ABC\nNhu cầu: LMS, VR',
    });
  });
});
