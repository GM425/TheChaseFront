import { TestBed } from '@angular/core/testing';

import { TablesService } from './tables-service';

describe('RoomService', () => {
  let service: TablesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TablesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
